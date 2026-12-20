# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50616762835
- Commit: `7537454eaa2323190e3fa173e660f7a326f0bbac`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d3b0d0c93ed9… (0 read)
- Repeat: 106 of 1732 tests repeated — specs directly changed 5/5, importers of a changed helper 7/146; budget 1037 s
- Measured lane spread (DEC-375 b): mean 571 s, largest 697 s (lane 13, +22 %); within the 25 % limit
- Written (UTC): 2026-12-20T11:29:55.387Z
- Passed: 3549 · Skipped: 476 · Failed: 6
- Gating failures: 6 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `shard 7`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 0 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 0 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 0 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 5, shard 14 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 8, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 2, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 8, shard 11 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 5, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 8, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FCR-1 / as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-20T11:07:31.254Z | 5.7 min |
| email | 2026-12-20T11:06:49.312Z | 0.3 min |
| webkit | 2026-12-20T11:08:09.159Z | 15.4 min |
| shard 1 | 2026-12-20T11:07:07.240Z | 9.6 min |
| shard 2 | 2026-12-20T11:07:53.707Z | 10.9 min |
| shard 3 | 2026-12-20T11:07:45.086Z | 8.7 min |
| shard 4 | 2026-12-20T11:07:16.224Z | 9.6 min |
| shard 5 | 2026-12-20T11:07:46.566Z | 9.8 min |
| shard 6 | 2026-12-20T11:07:46.661Z | 10.6 min |
| shard 7 | 2026-12-20T11:08:36.733Z | 8.9 min |
| shard 8 | 2026-12-20T11:08:56.310Z | 7.6 min |
| shard 9 | 2026-12-20T11:07:22.544Z | 8.2 min |
| shard 10 | 2026-12-20T11:07:45.585Z | 9.3 min |
| shard 11 | 2026-12-20T11:09:02.722Z | 10.4 min |
| shard 12 | 2026-12-20T11:07:08.031Z | 8.4 min |
| shard 13 | 2026-12-20T11:07:47.219Z | 11.6 min |
| shard 14 | 2026-12-20T11:10:37.476Z | 8.5 min |
| shard 15 | 2026-12-20T11:07:28.564Z | 8.6 min |
| shard 16 | 2026-12-20T11:17:30.188Z | 11.5 min |
| repeat | 2026-12-20T11:09:33.753Z | 12.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 14.1 min | webkit, shard 11, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.0 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.8 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 5 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 5 |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 12 |
| `admin-services.spec.ts` | 48 | 5.6 min | smoke, shard 8 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 2 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 14 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 4 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 11 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 8 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 6 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 15 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 14 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 20 | 2.1 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 5 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 15 |
| `press.spec.ts` | 22 | 1.8 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 1 |
| `ad-page-doors.spec.ts` | 90 | 1.3 min | shard 7, repeat |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 7 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 1.1 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 1 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 5 |
| `notifications-core.spec.ts` | 60 | 1.0 min | shard 16, repeat |
| `settings.spec.ts` | 16 | 1.0 min | shard 16 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `notice-control.spec.ts` | 42 | 0.7 min | shard 12, repeat |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `messages-safety.spec.ts` | 48 | 0.7 min | shard 12, repeat |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 13, repeat |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 12 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 16 |
| `messages-judge.spec.ts` | 36 | 0.5 min | shard 7, repeat |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `ad-translation-counts.spec.ts` | 42 | 0.5 min | smoke, shard 12, repeat |
| `messages-seller-tools.spec.ts` | 36 | 0.5 min | shard 10, repeat |
| `admin-errors.spec.ts` | 4 | 0.5 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 14 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 11, repeat |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 7 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 8 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 9 |
| `feed-bench-path.spec.ts` | 6 | 0.2 min | shard 10, repeat |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 12, repeat |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 127.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.4 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50616762835-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50616762835-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50616762835-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50616762835-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 70 (pool 4, fresh 66)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 50616762835-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 51 (pool 3, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 50616762835-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50616762835-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 50616762835-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 50616762835-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 4, fresh 40)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 50616762835-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 50616762835-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 50616762835-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 50616762835-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50616762835-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 50616762835-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50616762835-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50616762835-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 50616762835-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 48 (pool 4, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 50616762835-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 283 (pool 2, fresh 281)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 326 user(s) owned by process 50616762835-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 50616762835-local-repeat
```

## Server errors: shard 7

No `[ssr-error]` lines in the `shard 7` log (or no log was uploaded).

## Client errors: shard 7

No `[client-error]` lines in the `shard 7` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
