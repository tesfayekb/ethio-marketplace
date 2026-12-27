# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52042752933
- Commit: `28b95dc4d8f9948e6f05e634893b82bff9e5a223`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e2cef82cee5c… (0 read)
- Repeat: 47 of 47 tests repeated — specs directly changed 8/8, importers of a changed helper 0/0; budget 1153 s
- Measured lane spread (DEC-375 b): mean 623 s, largest 783 s (lane 1, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-27T02:35:27.982Z
- Passed: 3897 · Skipped: 468 · Failed: 2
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

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3, shard 13 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 3, shard 13, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 9 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 9 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 5 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 3 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 3, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 3, shard 13, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · AL-1 All listings: listings:view reads every listing but drafts; the e-mail only ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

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
| smoke | 2026-12-27T02:18:23.697Z | 6.9 min |
| email | 2026-12-27T02:18:50.933Z | 0.4 min |
| webkit | 2026-12-27T02:17:12.438Z | 12.9 min |
| shard 1 | 2026-12-27T02:17:19.960Z | 13.0 min |
| shard 2 | 2026-12-27T02:20:00.126Z | 9.5 min |
| shard 3 | 2026-12-27T02:17:05.276Z | 9.7 min |
| shard 4 | 2026-12-27T02:17:20.476Z | 11.5 min |
| shard 5 | 2026-12-27T02:24:10.022Z | 9.2 min |
| shard 6 | 2026-12-27T02:17:42.509Z | 11.1 min |
| shard 7 | 2026-12-27T02:18:54.585Z | 9.8 min |
| shard 8 | 2026-12-27T02:16:46.865Z | 10.0 min |
| shard 9 | 2026-12-27T02:17:08.959Z | 11.0 min |
| shard 10 | 2026-12-27T02:17:20.154Z | 11.6 min |
| shard 11 | 2026-12-27T02:17:05.315Z | 9.2 min |
| shard 12 | 2026-12-27T02:25:42.540Z | 8.9 min |
| shard 13 | 2026-12-27T02:17:20.162Z | 9.9 min |
| shard 14 | 2026-12-27T02:17:22.633Z | 12.5 min |
| shard 15 | 2026-12-27T02:17:22.920Z | 10.2 min |
| shard 16 | 2026-12-27T02:17:51.126Z | 9.2 min |
| repeat | 2026-12-27T02:18:58.097Z | 11.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.3 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.6 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.2 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.6 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 10 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 6 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 8 |
| `photo-pipeline.spec.ts` | 74 | 6.5 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 7 |
| `import-security.spec.ts` | 36 | 6.1 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 13 |
| `search.spec.ts` | 238 | 5.3 min | shard 11, repeat |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 13 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.9 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 5 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 8 |
| `failure-crawl-public.spec.ts` | 34 | 4.4 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.3 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 1 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 22 | 4.0 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 5 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.5 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 16 |
| `admin-guides.spec.ts` | 26 | 3.4 min | shard 14 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.2 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 2.8 min | shard 1 |
| `messages-seller-tools.spec.ts` | 182 | 2.8 min | shard 1, repeat |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 11 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 3 |
| `find-bar.spec.ts` | 14 | 2.2 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 7 |
| `staff-inbox.spec.ts` | 84 | 1.8 min | shard 10, repeat |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 12 |
| `exchange-rates.spec.ts` | 8 | 1.7 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 1 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 2 |
| `help-page.spec.ts` | 56 | 1.4 min | shard 12, repeat |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 4 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `press.spec.ts` | 22 | 1.1 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 8 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 2 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 13 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 1 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 3 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `find.spec.ts` | 24 | 0.6 min | shard 5 |
| `site-channels.spec.ts` | 28 | 0.6 min | shard 11, repeat |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.6 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 5 |
| `records-hold.spec.ts` | 14 | 0.5 min | shard 15, repeat |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 10 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 2 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 11 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 4 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 3 |
| `search-rules.spec.ts` | 4 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 1 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 13 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 13 |
| `telegram-deny.spec.ts` | 28 | 0.1 min | shard 10, repeat |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `telegram-link.spec.ts` | 28 | 0.1 min | shard 16, repeat |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 89.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 65.9 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52042752933-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52042752933-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52042752933-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 67 (pool 4, fresh 63)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 52042752933-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52042752933-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 48 (pool 4, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 52042752933-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 69 (pool 4, fresh 65)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52042752933-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 3, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 52042752933-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 3, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 52042752933-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 52042752933-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 100 (pool 4, fresh 96)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 105 user(s) owned by process 52042752933-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 52042752933-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 82 (pool 4, fresh 78)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 101 user(s) owned by process 52042752933-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 29 (pool 4, fresh 25)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 52042752933-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 52042752933-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 68 (pool 4, fresh 64)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 71 user(s) owned by process 52042752933-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 52042752933-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 52042752933-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 52042752933-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 614 (pool 1, fresh 613)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 746 user(s) owned by process 52042752933-local-repeat
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
