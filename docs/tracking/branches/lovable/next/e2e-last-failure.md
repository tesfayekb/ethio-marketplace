# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49087537796 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49087537796
- Commit: `61f981a572324397135ab6ee1e644cf2048dec3c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0b338acbb20a… (0 read)
- Repeat: 33 of 58 tests repeated — specs directly changed 3/4, importers of a changed helper 0/0; budget 984 s
- Measured lane spread (DEC-375 b): mean 539 s, largest 734 s (lane 3, +36 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-13T08:53:15.677Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 3
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 6` · posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117) — Error: "deadlock detected"
- FLAKY (passed on retry) · `desktop-1280` · source `shard 6` · posting-routes.spec.ts › POSTING ROUTES › PR-44 a business with its name and no first or last name publishes (INC-423) — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- FLAKY (passed on retry) · `mobile-360` · source `shard 10` · legal-certify.spec.ts › Legal certification › LG-18 edit_my_listing and renew_listing refuse without the certification and record it with it — Error: {"data":null,"error":"deadlock detected"}

## Flaky bodies (DEC-078)

### posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117)

- Source: `shard 6`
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
--- client errors of this attempt (DEC-177) ---
[client-error] request failed: GET /assets/sw-register-CsQhleCZ.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-D1NBw9xe.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
```

Context:

```text
            - generic [ref=e314]: Contact
      - navigation "Help" [ref=e315]:
        - heading "Help" [level=2] [ref=e316]
        - list [ref=e317]:
          - listitem [ref=e318]:
            - generic [ref=e319]: Safety
          - listitem [ref=e320]:
            - link "Why ads are refused" [ref=e321] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e322]:
        - heading "Legal" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - link "Terms" [ref=e326] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e327]:
            - link "Privacy" [ref=e328] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e330]: © 2026 ethio.com — All rights reserved.
```
```

### posting-routes.spec.ts › POSTING ROUTES › PR-44 a business with its name and no first or last name publishes (INC-423)

- Source: `shard 6`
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
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:91:47
```

Context:

```text
            - generic [ref=e322]: Contact
      - navigation "Help" [ref=e323]:
        - heading "Help" [level=2] [ref=e324]
        - list [ref=e325]:
          - listitem [ref=e326]:
            - generic [ref=e327]: Safety
          - listitem [ref=e328]:
            - link "Why ads are refused" [ref=e329] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e330]:
        - heading "Legal" [level=2] [ref=e331]
        - list [ref=e332]:
          - listitem [ref=e333]:
            - link "Terms" [ref=e334] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e335]:
            - link "Privacy" [ref=e336] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e338]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-18 edit_my_listing and renew_listing refuse without the certification and record it with it

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"

  536 |       p_language: "en",
  537 |     });
> 538 |     expect(edited.error, JSON.stringify(edited)).toBeNull();
      |                                                  ^
  539 |     expect((edited.data as Row)["ok"]).toBe(true);
  540 |     expect((await certificationsOf(live)).map((row) => row["action"])).toEqual(["edit"]);
  541 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:538:50
```

Context:

```text
            - generic [ref=e232]: Contact
      - navigation "Help" [ref=e233]:
        - heading "Help" [level=2] [ref=e234]
        - list [ref=e235]:
          - listitem [ref=e236]:
            - generic [ref=e237]: Safety
          - listitem [ref=e238]:
            - link "Why ads are refused" [ref=e239] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e240]:
        - heading "Legal" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - link "Terms" [ref=e244] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e245]:
            - link "Privacy" [ref=e246] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e248]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 11 | shard 6, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 13 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 6, shard 10 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 10 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 11 · Sources: shard 6, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 6, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · RP-4 system lock: super_admin role is read-only in UI and refused by the RPCs ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · RP-2 create: a super admin creates a custom role through step-up ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-13T08:35:43.473Z | 6.8 min |
| email | 2026-12-13T08:36:43.162Z | 0.4 min |
| webkit | 2026-12-13T08:35:46.302Z | 12.2 min |
| shard 1 | 2026-12-13T08:35:57.142Z | 9.8 min |
| shard 2 | 2026-12-13T08:35:44.112Z | 9.7 min |
| shard 3 | 2026-12-13T08:36:32.657Z | 12.2 min |
| shard 4 | 2026-12-13T08:36:08.764Z | 9.2 min |
| shard 5 | 2026-12-13T08:41:11.924Z | 11.1 min |
| shard 6 | 2026-12-13T08:35:26.166Z | 7.9 min |
| shard 7 | 2026-12-13T08:35:57.236Z | 8.3 min |
| shard 8 | 2026-12-13T08:35:52.680Z | 8.1 min |
| shard 9 | 2026-12-13T08:35:53.599Z | 8.7 min |
| shard 10 | 2026-12-13T08:37:13.660Z | 8.2 min |
| shard 11 | 2026-12-13T08:35:26.662Z | 8.3 min |
| shard 12 | 2026-12-13T08:38:14.494Z | 8.7 min |
| shard 13 | 2026-12-13T08:36:12.757Z | 9.6 min |
| shard 14 | 2026-12-13T08:35:29.978Z | 8.2 min |
| shard 15 | 2026-12-13T08:38:10.426Z | 8.7 min |
| shard 16 | 2026-12-13T08:35:24.189Z | 7.1 min |
| repeat | 2026-12-13T08:35:22.279Z | 11.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 15.9 min | smoke, shard 15, repeat |
| `shell.spec.ts` | 234 | 10.1 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.9 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 7 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 5.4 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 9 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 5 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.6 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 4 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 3 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 16 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 6 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 3 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.1 min | shard 2 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 6 |
| `admin-guides.spec.ts` | 24 | 2.4 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 5 |
| `one-line-slots-admin.spec.ts` | 18 | 2.3 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 10 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 4 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 7 |
| `press.spec.ts` | 22 | 1.1 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 10 |
| `legal-pages.spec.ts` | 42 | 1.0 min | shard 10, repeat |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 10 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `page-head.spec.ts` | 12 | 0.8 min | shard 8, repeat |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 4 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 9 |
| `settings.spec.ts` | 16 | 0.6 min | shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 5 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 2 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 1 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 69.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 61.4 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 61.2 s |
