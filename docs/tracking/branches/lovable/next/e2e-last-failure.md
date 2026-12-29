# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52571321540
- Commit: `5672a4d1efeb4640de808bd4c1236196d170249d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-865064374c9c… (0 read)
- Repeat: 15 of 15 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1213 s
- Measured lane spread (DEC-375 b): mean 646 s, largest 785 s (lane 12, +22 %); within the 25 % limit
- Written (UTC): 2026-12-29T17:31:01.514Z
- Passed: 3610 · Skipped: 478 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### shell.spec.ts › HM-3 the strip mirrors the menu's level; its back item returns it one level up

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0

  4291 |     const { back: backBox, strip: stripBox } = await layoutBoxes({ back, strip });
  4292 |     expect(backBox.y - stripBox.y).toBeLessThanOrEqual(1);
> 4293 |     if (dir === "rtl") expect(stripBox.x).toBeGreaterThan(300);
       |                                           ^
  4294 |     else expect(stripBox.x).toBeLessThanOrEqual(1);
  4295 |     // The menu shows the same level.
  4296 |     let menu = await openRailScope(page);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4293:43
```

Context:

```text
            - heading "All listings" [level=1] [ref=e147]:
      - main [ref=e144]:
        - generic [ref=e145]:
          - generic [ref=e146]:
              - generic [ref=e149]: All listings
            - generic [ref=e150]:
              - button "Make favourite" [ref=e151] [cursor=pointer]:
                - img
              - generic [ref=e152]: Make Phones & Tablets your favourite
            - button "Guide" [ref=e153] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e156]:
            - button "Filters" [ref=e157] [cursor=pointer]:
              - img
              - generic [ref=e158]: Filters
            - 'button "Sort: Recommended" [ref=e159] [cursor=pointer]':
              - img
              - generic [ref=e160]: "Sort: Recommended"
          - list [ref=e163]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 5 | shard 3, shard 10 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 15 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 3, shard 15 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 7, shard 9, shard 15 |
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
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 5 · Sources: shard 3, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · LT-20 Reorder lists a place's siblings and saves the order chosen with Up, throu ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · IG-1 categories: malformed, foreign, oversized and unreadable files are refused  ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 3, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · @private-identity IG-3 attributes: a changed file cannot be committed and previe ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 7, shard 9, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): IG-1 categories: malformed, foreign, oversized and unreadable files are refused  ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · SGB-1 content bands share Sage; panel header belongs to rail (360, dark) ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-29T17:14:56.309Z | 7.3 min |
| email | 2026-12-29T17:13:36.420Z | 0.4 min |
| webkit | 2026-12-29T17:13:21.177Z | 11.7 min |
| shard 1 | 2026-12-29T17:15:50.153Z | 11.6 min |
| shard 2 | 2026-12-29T17:13:58.495Z | 11.1 min |
| shard 3 | 2026-12-29T17:12:53.629Z | 10.4 min |
| shard 4 | 2026-12-29T17:13:00.844Z | 9.7 min |
| shard 5 | 2026-12-29T17:14:02.914Z | 10.9 min |
| shard 6 | 2026-12-29T17:14:49.857Z | 10.3 min |
| shard 7 | 2026-12-29T17:13:49.067Z | 11.2 min |
| shard 8 | 2026-12-29T17:12:54.916Z | 9.3 min |
| shard 9 | 2026-12-29T17:16:34.573Z | 9.7 min |
| shard 10 | 2026-12-29T17:13:08.391Z | 9.2 min |
| shard 11 | 2026-12-29T17:12:55.471Z | 10.4 min |
| shard 12 | 2026-12-29T17:13:59.606Z | 13.1 min |
| shard 13 | 2026-12-29T17:13:57.697Z | 10.7 min |
| shard 14 | 2026-12-29T17:13:36.438Z | 11.1 min |
| shard 15 | 2026-12-29T17:18:22.087Z | 11.8 min |
| shard 16 | 2026-12-29T17:13:53.337Z | 11.6 min |
| repeat | 2026-12-29T17:13:30.636Z | 8.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.9 min | shard 2 |
| `shell.spec.ts` | 234 | 10.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 3 |
| `saved-searches.spec.ts` | 210 | 9.5 min | shard 14, repeat |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 4 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 15 |
| `admin-services.spec.ts` | 48 | 7.2 min | smoke, shard 14 |
| `admin-roles.spec.ts` | 32 | 7.1 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 13 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 50 | 6.7 min | smoke, shard 7 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.5 min | shard 12 |
| `admin-categories-console.spec.ts` | 36 | 6.0 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 10 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 16 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 3 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 38 | 5.0 min | shard 16 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 11 |
| `choice-lists.spec.ts` | 96 | 4.8 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.8 min | smoke, shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.4 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 10 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 14 |
| `admin-guides.spec.ts` | 28 | 4.2 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 8 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.7 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 1 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 4 |
| `one-line-slots-admin.spec.ts` | 26 | 3.4 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 6 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 11 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 6 |
| `admin-attributes-import.spec.ts` | 44 | 2.2 min | shard 10 |
| `phone-frame.spec.ts` | 30 | 2.2 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 2 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 2 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 16 |
| `user-guides.spec.ts` | 20 | 1.5 min | shard 12 |
| `press.spec.ts` | 22 | 1.3 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 13 |
| `posting-routes-catalog.spec.ts` | 32 | 1.3 min | shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `search.spec.ts` | 42 | 1.2 min | webkit, shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 3 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 1 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 12 |
| `settings.spec.ts` | 16 | 0.8 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 12 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.7 min | shard 13 |
| `find.spec.ts` | 26 | 0.7 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 3 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 13 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 2 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 14 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 11 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 8 |
| `feed-index.spec.ts` | 30 | 0.4 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 14 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 12 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 9 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `shops.spec.ts` | 6 | 0.2 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 1 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52571321540-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52571321540-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52571321540-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 45 (pool 4, fresh 41)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 52571321540-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 52571321540-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 2, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 52571321540-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 54 (pool 3, fresh 51)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52571321540-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 4, fresh 29)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 39 user(s) owned by process 52571321540-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 52571321540-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52571321540-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52571321540-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 52571321540-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 52571321540-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 86 (pool 4, fresh 82)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 101 user(s) owned by process 52571321540-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 82 (pool 4, fresh 78)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 97 user(s) owned by process 52571321540-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 31 (pool 4, fresh 27)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 52571321540-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 104 (pool 4, fresh 100)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 117 user(s) owned by process 52571321540-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 47 (pool 4, fresh 43)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 52571321540-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52571321540-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 2, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 14 user(s) owned by process 52571321540-local-repeat
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).
