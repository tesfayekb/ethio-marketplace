# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49075093870 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49075093870
- Commit: `4f7f967c25e24599db73872bb1b127d1fd8fbc55`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-de53c7ba3508… (1 read: 49072130290 not green)
- Repeat: 58 of 1687 tests repeated — specs directly changed 1/4, importers of a changed helper 6/141; budget 1093 s
- Measured lane spread (DEC-375 b): mean 576 s, largest 691 s (lane 16, +20 %); within the 25 % limit
- Written (UTC): 2026-12-13T06:38:34.293Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 1` · legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- FLAKY (passed on retry) · `desktop-1280` · source `shard 16` · posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117) — Error: "deadlock detected"

## Flaky bodies (DEC-078)

### legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
--- further error 1 ---
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

   at helpers/posting.ts:234

  232 |  */
  233 | export function reapStep(label: string, error: { message: string } | null): void {
> 234 |   if (error) throw new Error(`[e2e:reap] ${label} failed: ${error.message}`);
      |                    ^
  235 | }
  236 |
  237 | export async function destroyPostableCategory(slug: string): Promise<void> {
    at reapStep (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:234:20)
    at destroyListingsOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:318:3)
    at destroy (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:121:35)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:410:5
```

Context:

```text
            - generic [ref=e309]: Contact
      - navigation "Help" [ref=e310]:
        - heading "Help" [level=2] [ref=e311]
        - list [ref=e312]:
          - listitem [ref=e313]:
            - generic [ref=e314]: Safety
          - listitem [ref=e315]:
            - link "Why ads are refused" [ref=e316] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117)

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"

  1093 |     const open = await publishedDraft(page, token, cat.id, city.id);
  1094 |     const opened = await reviewMove(reviewer, open, "active");
> 1095 |     expect(opened.error, JSON.stringify(opened.error)).toBeNull();
       |                                                        ^
  1096 |     expect(
  1097 |       (await listingTimes(open))?.expires_at,
  1098 |       "PR-23: an ad with no limit got an end",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:1095:56
```

Context:

```text
            - generic [ref=e309]: Contact
      - navigation "Help" [ref=e310]:
        - heading "Help" [level=2] [ref=e311]
        - list [ref=e312]:
          - listitem [ref=e313]:
            - generic [ref=e314]: Safety
          - listitem [ref=e315]:
            - link "Why ads are refused" [ref=e316] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

83 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 1, shard 13, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 1, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 5 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 1, shard 12 |
| `categories file too large` (quiet) | 2 | shard 4 |
| `categories nulByte` (quiet) | 2 | shard 4 |
| `categories unknownColumn` (quiet) | 2 | shard 4 |
| `countries badHeader` (quiet) | 2 | shard 4 |
| `countries nulByte` (quiet) | 2 | shard 4 |
| `countries tooManyRows` (quiet) | 2 | shard 4 |
| `countries unknownColumn` (quiet) | 2 | shard 4 |
| `countries wrongFile` (quiet) | 2 | shard 4 |
| `definitions nulByte` (quiet) | 2 | shard 4 |
| `definitions tooManyRows` (quiet) | 2 | shard 4 |
| `definitions unknownColumn` (quiet) | 2 | shard 4 |
| `links unknownColumn` (quiet) | 2 | shard 4 |
| `locations badHeader` (quiet) | 2 | shard 4 |
| `locations file too large` (quiet) | 2 | shard 4 |
| `locations nulByte` (quiet) | 2 | shard 4 |
| `locations unknownColumn` (quiet) | 2 | shard 4 |
| `locations wrongFile` (quiet) | 2 | shard 4 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 1, shard 12 |
| `strings badHeader` (quiet) | 2 | shard 4 |
| `strings emptyFile` (quiet) | 2 | shard 4 |
| `strings nulByte` (quiet) | 2 | shard 4 |
| `strings tooManyRows` (quiet) | 2 | shard 4 |
| `strings unknownColumn` (quiet) | 2 | shard 4 |
| `strings wrongFile` (quiet) | 2 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 1, shard 13, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 1, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 1, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 1, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · RP-17 P-1: the matrix shows the packages resource with View and Update, Update m ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T06:16:14.895Z | 7.3 min |
| email | 2026-12-13T06:12:39.386Z | 0.3 min |
| webkit | 2026-12-13T06:16:29.847Z | 10.2 min |
| shard 1 | 2026-12-13T06:15:46.084Z | 9.2 min |
| shard 2 | 2026-12-13T06:15:29.365Z | 9.7 min |
| shard 3 | 2026-12-13T06:16:59.620Z | 9.3 min |
| shard 4 | 2026-12-13T06:17:09.107Z | 8.9 min |
| shard 5 | 2026-12-13T06:16:31.174Z | 10.3 min |
| shard 6 | 2026-12-13T06:21:04.726Z | 9.0 min |
| shard 7 | 2026-12-13T06:14:57.139Z | 9.8 min |
| shard 8 | 2026-12-13T06:13:53.795Z | 9.4 min |
| shard 9 | 2026-12-13T06:18:16.434Z | 9.6 min |
| shard 10 | 2026-12-13T06:13:09.343Z | 7.5 min |
| shard 11 | 2026-12-13T06:15:18.964Z | 11.1 min |
| shard 12 | 2026-12-13T06:17:07.296Z | 9.7 min |
| shard 13 | 2026-12-13T06:17:06.049Z | 10.1 min |
| shard 14 | 2026-12-13T06:14:13.488Z | 9.9 min |
| shard 15 | 2026-12-13T06:16:12.516Z | 8.3 min |
| shard 16 | 2026-12-13T06:19:59.501Z | 11.5 min |
| repeat | 2026-12-13T06:18:54.503Z | 16.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-console.spec.ts` | 144 | 20.6 min | smoke, shard 9, repeat |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.7 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.0 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 7.4 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 8 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 11 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 6 |
| `admin-services.spec.ts` | 48 | 5.6 min | smoke, shard 10 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 1 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.1 min | shard 14 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 4 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.7 min | shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 4.7 min | smoke, shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 4.5 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 6 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 3.9 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 3 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.6 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.1 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.7 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 18 | 2.2 min | shard 3 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `ad-page-doors.spec.ts` | 90 | 1.6 min | shard 1, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 3 |
| `press.spec.ts` | 22 | 1.3 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 12 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 10 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 2 |
| `screening-pipeline.spec.ts` | 46 | 0.9 min | smoke, shard 10 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 4 |
| `account-saved.spec.ts` | 12 | 0.7 min | shard 3, repeat |
| `settings.spec.ts` | 16 | 0.7 min | shard 15 |
| `ad-translation-counts.spec.ts` | 42 | 0.6 min | smoke, shard 3, repeat |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 10 |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 9, repeat |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 15 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 5 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 14 |
| `admin-ai-calls.spec.ts` | 6 | 0.5 min | shard 2, repeat |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 2 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 12 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 5, repeat |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 94.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 68.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.4 s |
