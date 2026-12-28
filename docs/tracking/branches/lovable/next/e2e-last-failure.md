# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52195389623
- Commit: `1f8dafd60d15000f1dc418e74a33a8bd6e261889`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-75f3e091221d… (0 read)
- Repeat: 25 of 119 tests repeated — specs directly changed 0/0, importers of a changed helper 2/12; budget 1220 s
- Measured lane spread (DEC-375 b): mean 642 s, largest 765 s (lane 3, +19 %); within the 25 % limit
- Written (UTC): 2026-12-28T00:59:50.103Z
- Passed: 3464 · Skipped: 478 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog

- Source: `shard 9`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  1206 |       await refresh.focus();
  1207 |       await expect(refresh, "the person can reach Refresh inside the dialog").toBeFocused();
> 1208 |       await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
       |                                                          ^
  1209 |     } finally {
  1210 |       await page.context().setOffline(false);
```

Context:

```text
                      - heading [level=1]: E2E ad page local-x lfurgdcr
                    - heading [level=3]: Description
                    - heading [level=3]: Location
                    - heading [level=3]: Meet, inspect, then pay — no deposit, no payment link, no code
                            - alert:
                              - generic: Part of this page didn't load. Check your connection, then refresh the page.
                              - button: Refresh page
            - alert:
              - generic: Questions and answers
              - paragraph: We couldn't connect. Check your connection and try again.
              - button: Retry
            - alert:
              - generic: Similar ads
              - paragraph: We couldn't connect. Check your connection and try again.
              - button: Retry
      - alert [ref=e15]:
        - generic [ref=e16]: Part of this page didn't load. Check your connection, then refresh the page.
        - button "Refresh page" [active] [ref=e17] [cursor=pointer]
        - main:
          - main:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 8 | shard 6, shard 7, shard 8 |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 7 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 14 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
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
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 1 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 8 · Sources: shard 6, shard 7, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · LDR-6 two tabs resume two paused ads onto the seller's last free slot at once: e ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · RP-8 Amharic + no horizontal overflow ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-20 action=retire and action=reactivate walk the state machine ×1 · FND-3 a currency keeps the ads priced in it, alone or with an amount read in it; ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 206 of 206

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-28T00:35:37.294Z | 7.0 min |
| email | 2026-12-28T00:35:26.444Z | 0.4 min |
| webkit | 2026-12-28T00:34:37.341Z | 11.2 min |
| shard 1 | 2026-12-28T00:34:18.384Z | 11.5 min |
| shard 2 | 2026-12-28T00:35:10.190Z | 10.2 min |
| shard 3 | 2026-12-28T00:35:37.420Z | 12.8 min |
| shard 4 | 2026-12-28T00:39:57.708Z | 10.6 min |
| shard 5 | 2026-12-28T00:35:09.412Z | 10.0 min |
| shard 6 | 2026-12-28T00:35:36.333Z | 10.5 min |
| shard 7 | 2026-12-28T00:38:15.573Z | 9.7 min |
| shard 8 | 2026-12-28T00:35:09.953Z | 10.6 min |
| shard 9 | 2026-12-28T00:35:53.409Z | 12.0 min |
| shard 10 | 2026-12-28T00:36:45.081Z | 11.7 min |
| shard 11 | 2026-12-28T00:34:46.017Z | 8.9 min |
| shard 12 | 2026-12-28T00:34:21.170Z | 9.0 min |
| shard 13 | 2026-12-28T00:35:10.744Z | 9.3 min |
| shard 14 | 2026-12-28T00:35:31.370Z | 10.0 min |
| shard 15 | 2026-12-28T00:35:32.620Z | 12.1 min |
| shard 16 | 2026-12-28T00:38:09.659Z | 12.2 min |
| repeat | 2026-12-28T00:43:02.465Z | 15.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 21.9 min | smoke, shard 5, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 34 | 10.9 min | shard 2, repeat |
| `shell.spec.ts` | 234 | 9.8 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.5 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 7.4 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 7 |
| `admin-locations.spec.ts` | 46 | 6.9 min | shard 16 |
| `ad-page.spec.ts` | 104 | 6.8 min | webkit, shard 9 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 10 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 6.5 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 3 |
| `post-wizard-place.spec.ts` | 40 | 5.8 min | shard 15 |
| `admin-listings.spec.ts` | 82 | 5.7 min | webkit, shard 12 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 3 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.1 min | shard 13 |
| `failure-crawl-public.spec.ts` | 34 | 5.0 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 4.9 min | shard 16 |
| `admin-translations-governance.spec.ts` | 36 | 4.7 min | smoke, shard 4 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 4.6 min | webkit, shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 4.5 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 18 | 4.0 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `admin-guides.spec.ts` | 28 | 3.9 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 3.9 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.8 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 12 |
| `choice-lists.spec.ts` | 96 | 3.5 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 16 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.0 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 2 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 1 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 13 |
| `press.spec.ts` | 22 | 1.8 min | shard 9 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 7 |
| `exchange-rates.spec.ts` | 8 | 1.7 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.7 min | smoke, shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 4 |
| `search-rules.spec.ts` | 10 | 1.6 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 4 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 12 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 1.1 min | shard 9 |
| `search.spec.ts` | 34 | 1.0 min | shard 8 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 1 |
| `settings.spec.ts` | 16 | 0.9 min | shard 15 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 4 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 5 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 12 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 6 |
| `find.spec.ts` | 26 | 0.6 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 9 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 15 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 8 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 13 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 7 |
| `auth-signup.spec.ts` | 6 | 0.4 min | email |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 10 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 7 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 9 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 8 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 5 |
| `shops.spec.ts` | 6 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 13 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `saved-searches.spec.ts` | 10 | 0.1 min | shard 2 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 6 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 85.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 67.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 63.1 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52195389623-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52195389623-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52195389623-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 23 (pool 4, fresh 19)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 52195389623-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 52195389623-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 52195389623-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52195389623-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 4, fresh 29)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 52195389623-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 38 (pool 4, fresh 34)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 52195389623-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52195389623-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 52195389623-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 102 (pool 4, fresh 98)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 103 user(s) owned by process 52195389623-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 80 (pool 4, fresh 76)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 105 user(s) owned by process 52195389623-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 93 (pool 3, fresh 90)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 109 user(s) owned by process 52195389623-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 67 (pool 4, fresh 63)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52195389623-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 52195389623-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 52195389623-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 52195389623-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 52195389623-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 2, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 22 user(s) owned by process 52195389623-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 52195389623-local-repeat
```

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

```text
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-D1Z6VWmL.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/listing_questions (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×3
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-6-D3034q.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×5
[client-error] console.error: [client-error] the large map failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/map-large-D1Z6VWmL.js
[client-error] console.error: [client-error] the map failed to load: Unable to preload CSS for http://127.0.0.1:4173/assets/leaflet-vh-t_kPv.css
[client-error] request failed: GET /assets/sw-register-6-D3034q.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-Qi-RBPou.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/listing_questions (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-D1Z6VWmL.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
console.error: [client-error] app worker failed to load: Failed to fetch dynamically im... ×2
```
