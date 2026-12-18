# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50212217517
- Commit: `ac41fa4f32515d008059a521dc3bd45cec47fd8d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-32ce3cc52684… (0 read)
- Repeat: 5 of 5 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1055 s
- Measured lane spread (DEC-375 b): mean 583 s, largest 707 s (lane 11, +21 %); within the 25 % limit
- Written (UTC): 2026-12-18T03:07:21.226Z
- Passed: 3112 · Skipped: 453 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 2
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### mail-sender.spec.ts › MAIL SENDER — the claim, the record, the delivery route and the off link (stage 3, a2) › MSD-12 the off link over HTTP: the GET answers 303 and the person's preferences are unchanged, the POST stores false and the next emit writes no outbox row for the channel, a fixed event answers notEditable and stores nothing, and an altered token answers 400

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSD-12: the POST

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429
--- further error 1 ---
Error: MSD-12: the POST

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429

  244 |
  245 |     const off = await request.post(`${OFF}${query}`);
> 246 |     expect(off.status(), "MSD-12: the POST").toBe(200);
      |                                              ^
  247 |     expect(await off.json(), "MSD-12: switched off").toEqual({ ok: true });
  248 |     const stored = { [MAIL_EVENT]: { [scratch.channel]: false } };
  249 |     expect(await prefs(), "MSD-12: false is stored for the event and channel").toEqual(stored);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mail-sender.spec.ts:246:46
```

Context: context file not found for `mail-sender-MAIL-SENDER-the-claim-the-record-the-delivery-route-and-the-off-link-stage-3-a2-MSD-12-the-off-link-over-HTTP-the-GET-answers-303-and-the-person-s-preferences-are-unchanged-the-POST-stores-false-and-the-next-emit-writes-no-outbox-row-for-the-channel-a-fixed-event-answers-notEditable-and-stores-nothing-and-an-altered-token-answers-400-desktop-1280` — Playwright's name `mail-sender-MAIL-SENDER-—--771d4-n-altered-token-answers-400-desktop-1280`; this run carried 2 context file(s); of the same spec: none

### mail-sender.spec.ts › MAIL SENDER — the claim, the record, the delivery route and the off link (stage 3, a2) › MSD-12 the off link over HTTP: the GET answers 303 and the person's preferences are unchanged, the POST stores false and the next emit writes no outbox row for the channel, a fixed event answers notEditable and stores nothing, and an altered token answers 400

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSD-12: the POST

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429
--- further error 1 ---
Error: MSD-12: the POST

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429

  244 |
  245 |     const off = await request.post(`${OFF}${query}`);
> 246 |     expect(off.status(), "MSD-12: the POST").toBe(200);
      |                                              ^
  247 |     expect(await off.json(), "MSD-12: switched off").toEqual({ ok: true });
  248 |     const stored = { [MAIL_EVENT]: { [scratch.channel]: false } };
  249 |     expect(await prefs(), "MSD-12: false is stored for the event and channel").toEqual(stored);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mail-sender.spec.ts:246:46
```

Context: context file not found for `mail-sender-MAIL-SENDER-the-claim-the-record-the-delivery-route-and-the-off-link-stage-3-a2-MSD-12-the-off-link-over-HTTP-the-GET-answers-303-and-the-person-s-preferences-are-unchanged-the-POST-stores-false-and-the-next-emit-writes-no-outbox-row-for-the-channel-a-fixed-event-answers-notEditable-and-stores-nothing-and-an-altered-token-answers-400-desktop-1280` — Playwright's name `mail-sender-MAIL-SENDER-—--771d4-n-altered-token-answers-400-desktop-1280`; this run carried 2 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 13` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)
- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 13`
- Project: `mobile-360`

```text
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  158 |           factorFailed,
  159 |           `${TAG} AG-1 ${section.path}: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)`,
> 160 |         ).toHaveCount(0);
      |           ^
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e420]: Contact
      - navigation "Help" [ref=e421]:
        - heading "Help" [level=2] [ref=e422]
        - list [ref=e423]:
          - listitem [ref=e424]:
            - generic [ref=e425]: Safety
          - listitem [ref=e426]:
            - link "Why ads are refused" [ref=e427] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e428]:
        - heading "Legal" [level=2] [ref=e429]
        - list [ref=e430]:
          - listitem [ref=e431]:
            - link "Terms" [ref=e432] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e433]:
            - link "Privacy" [ref=e434] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e436]: © 2026 ethio.com — All rights reserved.
```
```

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 13`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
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
            - generic [ref=e242]: Contact
      - navigation "Help" [ref=e243]:
        - heading "Help" [level=2] [ref=e244]
        - list [ref=e245]:
          - listitem [ref=e246]:
            - generic [ref=e247]: Safety
          - listitem [ref=e248]:
            - link "Why ads are refused" [ref=e249] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e250]:
        - heading "Legal" [level=2] [ref=e251]
        - list [ref=e252]:
          - listitem [ref=e253]:
            - link "Terms" [ref=e254] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e255]:
            - link "Privacy" [ref=e256] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e258]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 4, shard 9 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 4, shard 10, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 11 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 10, shard 11 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 4, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · AT-55 the option search and parent filter narrow the rows, and a save after filt ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 4, shard 10, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · FCR-86 /admin/safety-stop as staff: loads clean and says every failed read ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · ASF-6 Exceptions and the decision log open from the admin menu at 360, 768 and 1 ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 10, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 170 of 170

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-18T02:52:32.590Z | 5.7 min |
| email | 2026-12-18T02:52:20.657Z | 0.3 min |
| webkit | 2026-12-18T02:54:29.240Z | 12.0 min |
| shard 1 | 2026-12-18T02:52:40.081Z | 9.6 min |
| shard 2 | 2026-12-18T02:53:12.631Z | 9.9 min |
| shard 3 | 2026-12-18T02:53:03.400Z | 9.8 min |
| shard 4 | 2026-12-18T02:52:38.663Z | 8.1 min |
| shard 5 | 2026-12-18T02:52:42.419Z | 8.8 min |
| shard 6 | 2026-12-18T02:53:10.081Z | 9.0 min |
| shard 7 | 2026-12-18T02:53:03.128Z | 9.5 min |
| shard 8 | 2026-12-18T02:52:12.051Z | 8.7 min |
| shard 9 | 2026-12-18T02:56:37.904Z | 9.4 min |
| shard 10 | 2026-12-18T02:53:15.832Z | 10.0 min |
| shard 11 | 2026-12-18T02:53:58.367Z | 11.8 min |
| shard 12 | 2026-12-18T02:53:01.530Z | 10.7 min |
| shard 13 | 2026-12-18T02:53:02.561Z | 10.8 min |
| shard 14 | 2026-12-18T02:52:53.991Z | 10.0 min |
| shard 15 | 2026-12-18T02:53:02.098Z | 10.7 min |
| shard 16 | 2026-12-18T02:53:46.867Z | 8.5 min |
| repeat | 2026-12-18T02:55:40.407Z | 1.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 12 | 8.5 min | shard 3 |
| `admin-services.spec.ts` | 48 | 8.3 min | smoke, shard 11 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 7 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 7 |
| `admin-categories-console.spec.ts` | 34 | 6.2 min | shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 8 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 5 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.8 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 2 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.8 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.5 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.5 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 3.7 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 3 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 8 |
| `admin-guides.spec.ts` | 24 | 3.6 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 3.5 min | smoke, shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 16 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 20 | 2.9 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.5 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 9 |
| `screening-pipeline.spec.ts` | 46 | 2.3 min | smoke, shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.9 min | webkit, shard 11 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `press.spec.ts` | 22 | 1.6 min | shard 12 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 7 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `screening-words.spec.ts` | 8 | 1.0 min | shard 6 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 2 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `mail-sender.spec.ts` | 70 | 0.8 min | shard 10, repeat |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 9 |
| `settings.spec.ts` | 16 | 0.7 min | shard 1 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 11 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.7 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `screening-judge.spec.ts` | 24 | 0.6 min | shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.6 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.5 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 14 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 4 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 2 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 8 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 69.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-96 /admin/safety/words as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.3 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50212217517-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50212217517-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 3, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50212217517-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 50212217517-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 3, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50212217517-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 32 (pool 4, fresh 28)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 50212217517-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50212217517-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 50212217517-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 50212217517-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 50212217517-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50212217517-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 59 (pool 4, fresh 55)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 50212217517-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 50212217517-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 50212217517-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 4, fresh 52)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 69 user(s) owned by process 50212217517-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 49 (pool 0, fresh 49)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 98 user(s) owned by process 50212217517-local-repeat
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
